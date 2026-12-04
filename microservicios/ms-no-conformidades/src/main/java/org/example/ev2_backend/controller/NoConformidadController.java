package org.example.ev2_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.ev2_backend.model.NoConformidad;
import org.example.ev2_backend.repository.NoConformidadRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/desviaciones")
@Tag(name = "No Conformidades", description = "Gestión de desviaciones y acciones correctivas")
public class NoConformidadController {

    private final NoConformidadRepository repository;

    public NoConformidadController(NoConformidadRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Operation(summary = "Listar todas las no conformidades")
    public List<NoConformidad> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener no conformidad por ID")
    public ResponseEntity<NoConformidad> obtener(@PathVariable Long id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Registrar desviación de calidad")
    public NoConformidad crear(@RequestBody NoConformidad nc) {
        return repository.save(nc);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Registrar acción correctiva y marcar lote como Corregido")
    public ResponseEntity<NoConformidad> actualizar(@PathVariable Long id, @RequestBody NoConformidad datos) {
        return repository.findById(id).map(nc -> {
            nc.setCodigoLote(datos.getCodigoLote());
            nc.setParametroAfectado(datos.getParametroAfectado());
            nc.setDescripcionDefecto(datos.getDescripcionDefecto());
            nc.setAccionCorrectiva(datos.getAccionCorrectiva());
            nc.setResponsable(datos.getResponsable());
            nc.setEstado(datos.getEstado());
            return ResponseEntity.ok(repository.save(nc));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar registro de no conformidad")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}