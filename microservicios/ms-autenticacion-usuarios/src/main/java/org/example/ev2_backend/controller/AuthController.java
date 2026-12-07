package org.example.ev2_backend.controller;

import org.example.ev2_backend.model.Usuario;
import org.example.ev2_backend.repository.UsuarioRepository;
import org.example.ev2_backend.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record UsuarioDto(Long id, String username, String nombreCompleto, String rol) {}

    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            AuthenticationManager authenticationManager,
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    private UsuarioDto toDto(Usuario u) {
        return new UsuarioDto(u.getId(), u.getUsername(), u.getNombreCompleto(), u.getRol());
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(username, password)
            );
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Credenciales incorrectas"));
        }

        Usuario usuario = usuarioRepository.findByUsername(username).orElseThrow();
        String token = jwtService.generarToken(usuario.getUsername(), usuario.getRol(), usuario.getNombreCompleto());

        return ResponseEntity.ok(Map.of(
                "token", token,
                "username", usuario.getUsername(),
                "nombre", usuario.getNombreCompleto(),
                "rol", usuario.getRol()
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registrar(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");
        String nombre = request.getOrDefault("nombreCompleto", username);
        String rol = request.getOrDefault("rol", "SUPERVISOR").toUpperCase();

        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Usuario y contraseÃ±a obligatorios"));
        }

        if (usuarioRepository.existsByUsername(username)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "El usuario ya existe"));
        }

        Usuario nuevo = new Usuario(username, passwordEncoder.encode(password), nombre, rol);
        usuarioRepository.save(nuevo);

        String token = jwtService.generarToken(nuevo.getUsername(), nuevo.getRol(), nuevo.getNombreCompleto());

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "token", token,
                "username", nuevo.getUsername(),
                "nombre", nuevo.getNombreCompleto(),
                "rol", nuevo.getRol()
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<?> perfilActual(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "No autenticado"));
        }
        Usuario usuario = usuarioRepository.findByUsername(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(toDto(usuario));
    }

    @GetMapping("/usuarios")
    public ResponseEntity<List<UsuarioDto>> listarUsuarios() {
        List<UsuarioDto> lista = usuarioRepository.findAll().stream()
                .map(this::toDto)
                .toList();
        return ResponseEntity.ok(lista);
    }

    @PostMapping("/usuarios")
    public ResponseEntity<?> crearUsuario(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");
        String nombre = request.getOrDefault("nombreCompleto", username);
        String rol = request.getOrDefault("rol", "TECNICO").toUpperCase();

        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Usuario y contraseÃ±a obligatorios"));
        }
        if (usuarioRepository.existsByUsername(username.trim())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "El nombre de usuario ya existe"));
        }

        Usuario nuevo = new Usuario(username.trim(), passwordEncoder.encode(password), nombre.trim(), rol);
        Usuario guardado = usuarioRepository.save(nuevo);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(guardado));
    }

    @PutMapping("/usuarios/{id}")
    public ResponseEntity<?> actualizarUsuario(@PathVariable Long id, @RequestBody Map<String, String> request) {
        return usuarioRepository.findById(id).<ResponseEntity<?>>map(u -> {
            String nombre = request.get("nombreCompleto");
            String rol = request.get("rol");
            String password = request.get("password");

            if (nombre != null && !nombre.isBlank()) {
                u.setNombreCompleto(nombre.trim());
            }
            if (rol != null && !rol.isBlank()) {
                u.setRol(rol.trim().toUpperCase());
            }
            if (password != null && !password.isBlank()) {
                u.setPassword(passwordEncoder.encode(password));
            }
            Usuario actualizado = usuarioRepository.save(u);
            return ResponseEntity.ok(toDto(actualizado));
        }).orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Usuario no encontrado")));
    }

    @DeleteMapping("/usuarios/{id}")
    public ResponseEntity<?> eliminarUsuario(@PathVariable Long id, Authentication authentication) {
        return usuarioRepository.findById(id).<ResponseEntity<?>>map(u -> {
            if (authentication != null && u.getUsername().equals(authentication.getName())) {
                return ResponseEntity.badRequest().body(Map.of("error", "No puedes eliminar tu propio usuario administrador en sesiÃ³n"));
            }
            usuarioRepository.delete(u);
            return ResponseEntity.ok(Map.of("mensaje", "Usuario eliminado correctamente"));
        }).orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Usuario no encontrado")));
    }
}
