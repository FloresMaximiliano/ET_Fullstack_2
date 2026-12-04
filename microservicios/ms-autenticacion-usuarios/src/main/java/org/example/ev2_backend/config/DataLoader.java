package org.example.ev2_backend.config;

import org.example.ev2_backend.model.Usuario;
import org.example.ev2_backend.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner initUsuarios(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (usuarioRepository.count() == 0) {
                usuarioRepository.save(new Usuario("admin", passwordEncoder.encode("admin123"), "Administrador TextilChile", "ADMIN"));
                usuarioRepository.save(new Usuario("supervisor", passwordEncoder.encode("super123"), "Carlos Supervisor", "SUPERVISOR"));
                usuarioRepository.save(new Usuario("tecnico", passwordEncoder.encode("tec123"), "Ana Técnico Calidad", "TECNICO"));
            }
        };
    }
}