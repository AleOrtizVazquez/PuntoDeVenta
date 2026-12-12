package com.renata.pos.usuario;

import com.renata.pos.comun.NegocioException;
import com.renata.pos.config.RenataProperties;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtEncoder jwtEncoder;
    private final RenataProperties props;
    private final LimiteIntentos limite;
    private final String hashFalso;

    UsuarioService(UsuarioRepository usuarios, PasswordEncoder encoder, JwtEncoder jwtEncoder, RenataProperties props,
                   LimiteIntentos limite) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwtEncoder = jwtEncoder;
        this.props = props;
        this.limite = limite;
        this.hashFalso = encoder.encode("sin-usuario");
    }

    public UsuarioDto.Sesion iniciarSesion(UsuarioDto.Login login) {
        String nombre = normalizar(login.usuario());
        limite.registrar(nombre);
        Usuario u = usuarios.findByUsuario(nombre).orElse(null);
        // Siempre se compara un hash para no revelar por tiempo de respuesta qué usuarios existen.
        boolean coincide = encoder.matches(login.password(), u == null ? hashFalso : u.getPasswordHash());
        if (u == null || !coincide || !u.isActivo()) {
            throw NegocioException.noAutorizado("Usuario o contraseña incorrectos");
        }
        limite.limpiar(nombre);
        Instant ahora = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(u.getId().toString())
                .issuedAt(ahora)
                .expiresAt(ahora.plus(props.jwt().vigencia()))
                .build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
        return new UsuarioDto.Sesion(token, UsuarioDto.de(u));
    }

    @Transactional(readOnly = true)
    public List<UsuarioDto> listar() {
        return usuarios.findAllByOrderByNombre().stream().map(UsuarioDto::de).toList();
    }

    @Transactional
    public UsuarioDto crear(UsuarioDto.Crear datos) {
        String nombreUsuario = normalizar(datos.usuario());
        if (usuarios.existsByUsuario(nombreUsuario)) {
            throw NegocioException.conflicto("Ese nombre de usuario ya existe");
        }
        Usuario u = new Usuario();
        u.setUsuario(nombreUsuario);
        u.setNombre(datos.nombre().trim());
        u.setRol(datos.rol());
        u.setPasswordHash(encoder.encode(datos.password()));
        return UsuarioDto.de(usuarios.save(u));
    }

    @Transactional
    public UsuarioDto actualizar(long id, UsuarioDto.Actualizar datos, long quien) {
        Usuario u = usuarios.findById(id).orElseThrow(() -> NegocioException.noEncontrado("Usuario no encontrado"));
        if (id == quien && (!datos.activo() || datos.rol() != Rol.ADMIN)) {
            throw NegocioException.invalido("No puedes quitarte a ti mismo el acceso de administración");
        }
        u.setNombre(datos.nombre().trim());
        u.setRol(datos.rol());
        u.setActivo(datos.activo());
        if (datos.password() != null) {
            u.setPasswordHash(encoder.encode(datos.password()));
        }
        return UsuarioDto.de(u);
    }

    private static String normalizar(String usuario) {
        return usuario.trim().toLowerCase(Locale.ROOT);
    }
}
