package org.example.ev2_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.ev2_backend.model.Auditoria;
import org.example.ev2_backend.repository.AuditoriaRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auditorias")
@Tag(name = "Auditorías y Cumplimiento", description = "Bitácora normativa y seguimiento de hallazgos")
public class AuditoriaController {

    private final AuditoriaRepository repository;

    public AuditoriaController(AuditoriaRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Operation(summary = "Listar auditorías y hallazgos")
    public List<Auditoria> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener auditoría por ID")
    public ResponseEntity<Auditoria> obtener(@PathVariable Long id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Registrar auditoría o hallazgo normativo")
    public Auditoria crear(@RequestBody Auditoria auditoria) {
        return repository.save(auditoria);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar plan de cierre o estado de auditoría")
    public ResponseEntity<Auditoria> actualizar(@PathVariable Long id, @RequestBody Auditoria datos) {
        return repository.findById(id).map(a -> {
            a.setCodigoAuditoria(datos.getCodigoAuditoria());
            a.setNormaEvaluada(datos.getNormaEvaluada());
            a.setFechaAuditoria(datos.getFechaAuditoria());
            a.setHallazgo(datos.getHallazgo());
            a.setPlanCierre(datos.getPlanCierre());
            a.setEstado(datos.getEstado());
            return ResponseEntity.ok(repository.save(a));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar registro de auditoría")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}