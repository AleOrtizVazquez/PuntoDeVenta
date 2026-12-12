package com.renata.pos.config;

import com.renata.pos.usuario.Rol;
import com.renata.pos.usuario.Usuario;
import com.renata.pos.usuario.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Locale;

/** Crea la primera cuenta de administración cuando la base está vacía. */
@Slf4j
@Component
@RequiredArgsConstructor
class AdminInicial implements ApplicationRunner {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final RenataProperties props;

    @Override
    public void run(ApplicationArguments args) {
        if (usuarios.count() > 0) {
            return;
        }
        String password = props.admin().password();
        if (password == null || password.length() < 8) {
            throw new IllegalStateException("Define ADMIN_PASSWORD (mínimo 8 caracteres) para crear el primer usuario");
        }
        Usuario admin = new Usuario();
        admin.setUsuario(props.admin().usuario().toLowerCase(Locale.ROOT));
        admin.setNombre("Administración");
        admin.setRol(Rol.ADMIN);
        admin.setPasswordHash(encoder.encode(password));
        usuarios.save(admin);
        log.info("Usuario inicial '{}' creado", admin.getUsuario());
    }
}
