package com.renata.pos;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.RequestBuilder;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.postgresql.PostgreSQLContainer;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Recorre la API completa contra un PostgreSQL real. */
@SpringBootTest(properties = {
        "spring.config.import=",
        "POSTGRES_PASSWORD=no-se-usa",
        "LIQUIBASE_CONTEXTS=prod",
        "JWT_SECRET=secreto-solo-para-pruebas-0123456789",
        "ADMIN_USUARIO=admin",
        "ADMIN_PASSWORD=admin-de-prueba"
})
@AutoConfigureMockMvc
class PosIntegracionTest {

    @ServiceConnection
    static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:17-alpine");

    static {
        POSTGRES.start();
    }

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;

    String admin;
    String cajero;

    @BeforeEach
    void preparar() throws Exception {
        jdbc.execute("truncate movimientos_inventario, venta_detalles, ventas, producto_fotos, productos restart identity");
        jdbc.update("delete from usuarios where usuario <> 'admin'");
        admin = entrar("admin", "admin-de-prueba");
        mvc.perform(con(admin, post("/api/usuarios")).content("""
                {"usuario":"Caja1","nombre":"Caja Uno","rol":"CAJERO","password":"caja-de-prueba"}"""))
                .andExpect(status().isCreated());
        cajero = entrar("caja1", "caja-de-prueba");
    }

    @Test
    void laApiExigeSesionYRechazaCredencialesMalas() throws Exception {
        mvc.perform(get("/api/productos")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"usuario\":\"admin\",\"password\":\"otra\"}")).andExpect(status().isUnauthorized());
    }

    @Test
    void variosIntentosFallidosBloqueanSoloAEseUsuario() throws Exception {
        for (int i = 0; i < 10; i++) {
            mvc.perform(login("nadie", "mala")).andExpect(status().isUnauthorized());
        }
        mvc.perform(login("NADIE", "mala")).andExpect(status().isTooManyRequests());
        mvc.perform(login("admin", "admin-de-prueba")).andExpect(status().isOk());
    }

    @Test
    void elCajeroNoAdministraNiVeCostos() throws Exception {
        crearProducto("PEL-001", "100.00", 5);
        mvc.perform(con(cajero, get("/api/productos"))).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].precio").value(100.0))
                .andExpect(jsonPath("$[0].costo").isEmpty());
        mvc.perform(con(cajero, post("/api/productos")).content(producto("PEL-002", "1.00", 1, null)))
                .andExpect(status().isForbidden());
        mvc.perform(con(cajero, get("/api/usuarios"))).andExpect(status().isForbidden());
    }

    @Test
    void darDeBajaAUnCajeroInvalidaSuSesion() throws Exception {
        Integer id = jdbc.queryForObject("select id from usuarios where usuario = 'caja1'", Integer.class);
        mvc.perform(con(admin, put("/api/usuarios/" + id)).content("""
                {"nombre":"Caja Uno","rol":"CAJERO","activo":false}""")).andExpect(status().isOk());
        mvc.perform(con(cajero, get("/api/productos"))).andExpect(status().isUnauthorized());
    }

    @Test
    void laVentaCalculaImportesDescuentaYDejaBitacora() throws Exception {
        int id = crearProducto("TAZ-001", "149.50", 10);
        // 3 × 149.50 = 448.50; 15 % = 67.275 → 67.28; total 381.22
        mvc.perform(con(cajero, post("/api/ventas"))
                        .content(venta(UUID.randomUUID(), id, 3, 15, "EFECTIVO", "400", "381.22")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.folio").value("R-00001"))
                .andExpect(jsonPath("$.cajero").value("Caja Uno"))
                .andExpect(jsonPath("$.descuento").value(67.28))
                .andExpect(jsonPath("$.total").value(381.22))
                .andExpect(jsonPath("$.cambio").value(18.78));
        assertThat(existencia(id)).isEqualTo(7);
        mvc.perform(con(admin, get("/api/productos/" + id + "/movimientos")))
                .andExpect(jsonPath("$[0].tipo").value("VENTA"))
                .andExpect(jsonPath("$[0].cantidad").value(-3))
                .andExpect(jsonPath("$[0].existencia").value(7))
                .andExpect(jsonPath("$[0].usuario").value("Caja Uno"))
                .andExpect(jsonPath("$[1].tipo").value("ALTA"));
        mvc.perform(con(cajero, get("/api/reportes/dia")))
                .andExpect(jsonPath("$.total").value(381.22))
                .andExpect(jsonPath("$.tickets").value(1))
                .andExpect(jsonPath("$.articulos").value(3))
                .andExpect(jsonPath("$.porFormaPago.EFECTIVO").value(381.22))
                .andExpect(jsonPath("$.masVendidos[0].sku").value("TAZ-001"));
        mvc.perform(con(cajero, get("/api/ventas")))
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.elementos[0].detalles[0].cantidad").value(3));
    }

    @Test
    void laVentaSeRechazaSinDejarRastro() throws Exception {
        int id = crearProducto("TAZ-001", "50.00", 2);
        mvc.perform(con(cajero, post("/api/ventas")).content(venta(UUID.randomUUID(), id, 3, 0, "TARJETA", null, "150")))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.detail", containsString("quedan 2")));
        mvc.perform(con(cajero, post("/api/ventas")).content(venta(UUID.randomUUID(), id, 1, 0, "EFECTIVO", "20", "50")))
                .andExpect(status().isBadRequest());
        // El cajero veía un precio viejo.
        mvc.perform(con(cajero, post("/api/ventas")).content(venta(UUID.randomUUID(), id, 1, 0, "TARJETA", null, "45")))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.detail", containsString("50.00")));
        mvc.perform(con(cajero, post("/api/ventas")).content(venta(UUID.randomUUID(), id, -1, 0, "TARJETA", null, "0")))
                .andExpect(status().isBadRequest());
        assertThat(existencia(id)).isEqualTo(2);
        assertThat(jdbc.queryForObject("select count(*) from ventas", Integer.class)).isZero();
    }

    @Test
    void dosCajasNoVendenLaMismaPieza() throws Exception {
        int id = crearProducto("FLO-001", "10.00", 5);
        List<Integer> estados = enParalelo(12, () -> cobrarUna(UUID.randomUUID(), id));
        assertThat(estados).filteredOn(e -> e == 201).hasSize(5);
        assertThat(estados).filteredOn(e -> e == 409).hasSize(7);
        assertThat(existencia(id)).isZero();
    }

    @Test
    void reintentarElMismoCobroNoLoDuplica() throws Exception {
        int id = crearProducto("FLO-001", "10.00", 5);
        UUID clave = UUID.randomUUID();
        assertThat(enParalelo(6, () -> cobrarUna(clave, id))).containsOnly(201);
        assertThat(existencia(id)).isEqualTo(4);
    }

    @Test
    void editarConDatosViejosNoPisaLaVenta() throws Exception {
        int id = crearProducto("VEL-001", "10.00", 5);
        mvc.perform(con(cajero, post("/api/ventas")).content(venta(UUID.randomUUID(), id, 2, 0, "TARJETA", null, "20")))
                .andExpect(status().isCreated());
        mvc.perform(con(admin, put("/api/productos/" + id)).content(producto("VEL-001", "12.00", 5, 0L)))
                .andExpect(status().isConflict());
        Long version = jdbc.queryForObject("select version from productos where id = ?", Long.class, id);
        mvc.perform(con(admin, put("/api/productos/" + id)).content(producto("VEL-001", "12.00", 10, version)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.existencia").value(10));
        mvc.perform(con(admin, get("/api/productos/" + id + "/movimientos")))
                .andExpect(jsonPath("$[0].tipo").value("AJUSTE")).andExpect(jsonPath("$[0].cantidad").value(7));
    }

    @Test
    void skuConsecutivoUnicoYReutilizableTrasLaBaja() throws Exception {
        int id = crearProducto("PEL-007", "10.00", 1);
        mvc.perform(con(admin, post("/api/productos")).content(producto("pel-007", "10.00", 1, null)))
                .andExpect(status().isConflict());
        mvc.perform(con(admin, delete("/api/productos/" + id))).andExpect(status().isNoContent());
        mvc.perform(con(admin, get("/api/productos"))).andExpect(jsonPath("$").isEmpty());
        mvc.perform(con(admin, get("/api/productos/siguiente-sku?categoria=PEL")))
                .andExpect(jsonPath("$.sku").value("PEL-008"));
        crearProducto("PEL-007", "10.00", 1);
    }

    @Test
    void laFotoSoloAceptaImagenes() throws Exception {
        int id = crearProducto("PEL-001", "10.00", 1);
        byte[] jpg = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0x00, 0x01};
        mvc.perform(foto(id, "<svg onload=alert(1)>".getBytes(StandardCharsets.UTF_8))).andExpect(status().isBadRequest());
        mvc.perform(foto(id, jpg)).andExpect(status().isOk())
                .andExpect(jsonPath("$.foto").value("/api/productos/" + id + "/foto?v=1"));
        mvc.perform(foto(id, jpg)).andExpect(status().isOk());
        mvc.perform(get("/api/productos/" + id + "/foto")).andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_JPEG)).andExpect(content().bytes(jpg));
    }

    private static MockHttpServletRequestBuilder con(String token, MockHttpServletRequestBuilder r) {
        return r.header("Authorization", "Bearer " + token).contentType(MediaType.APPLICATION_JSON);
    }

    private static RequestBuilder login(String usuario, String password) {
        return post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"usuario\":\"%s\",\"password\":\"%s\"}".formatted(usuario, password));
    }

    private RequestBuilder foto(int id, byte[] contenido) {
        return multipart(HttpMethod.PUT, "/api/productos/" + id + "/foto")
                .file(new MockMultipartFile("foto", "foto.jpg", "image/jpeg", contenido))
                .header("Authorization", "Bearer " + admin);
    }

    private String entrar(String usuario, String password) throws Exception {
        String json = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"usuario\":\"%s\",\"password\":\"%s\"}".formatted(usuario, password)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(json, "$.token");
    }

    private int crearProducto(String sku, String precio, int existencia) throws Exception {
        String json = mvc.perform(con(admin, post("/api/productos")).content(producto(sku, precio, existencia, null)))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(json, "$.id");
    }

    private int cobrarUna(UUID clave, int producto) throws Exception {
        return mvc.perform(con(cajero, post("/api/ventas")).content(venta(clave, producto, 1, 0, "TARJETA", null, "10")))
                .andReturn().getResponse().getStatus();
    }

    private int existencia(int id) {
        return jdbc.queryForObject("select existencia from productos where id = ?", Integer.class, id);
    }

    private static String producto(String sku, String precio, int existencia, Long version) {
        return """
                {"sku":"%s","nombre":"Producto","categoria":"PEL","precio":%s,"costo":5,"existencia":%d,"stockMinimo":1,"version":%s}"""
                .formatted(sku, precio, existencia, version);
    }

    private static String venta(UUID clave, int producto, int cantidad, int descuento, String pago, String recibido,
                                String total) {
        return """
                {"claveIdempotencia":"%s","lineas":[{"productoId":%d,"cantidad":%d}],"descuentoPct":%d,
                 "formaPago":"%s","recibido":%s,"totalEsperado":%s}"""
                .formatted(clave, producto, cantidad, descuento, pago, recibido, total);
    }

    private static <T> List<T> enParalelo(int n, Callable<T> tarea) throws Exception {
        try (ExecutorService hilos = Executors.newFixedThreadPool(n)) {
            List<T> r = new ArrayList<>();
            for (Future<T> f : hilos.invokeAll(Collections.nCopies(n, tarea))) {
                r.add(f.get());
            }
            return r;
        }
    }
}
