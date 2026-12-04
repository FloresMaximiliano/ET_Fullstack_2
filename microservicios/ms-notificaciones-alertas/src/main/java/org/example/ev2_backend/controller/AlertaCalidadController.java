package org.example.ev2_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.ev2_backend.model.AlertaCalidad;
import org.example.ev2_backend.repository.AlertaCalidadRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alertas")
@Tag(name = "Notificaciones y Alertas", description = "Alertas automáticas ante desviaciones en línea")
public class AlertaCalidadController {

    private final AlertaCalidadRepository repository;

    public AlertaCalidadController(AlertaCalidadRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Operation(summary = "Listar alertas de calidad")
    public List<AlertaCalidad> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener alerta por ID")
    public ResponseEntity<AlertaCalidad> obtener(@PathVariable Long id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Emitir nueva alerta automática de desviación")
    public AlertaCalidad crear(@RequestBody AlertaCalidad alerta) {
        if (alerta.getLeida() == null) alerta.setLeida(false);
        return repository.save(alerta);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Marcar alerta como leída o actualizar estado")
    public ResponseEntity<AlertaCalidad> actualizar(@PathVariable Long id, @RequestBody AlertaCalidad datos) {
        return repository.findById(id).map(a -> {
            a.setCodigoLote(datos.getCodigoLote());
            a.setLineaProduccion(datos.getLineaProduccion());
            a.setSeveridad(datos.getSeveridad());
            a.setMensaje(datos.getMensaje());
            a.setRolDestinatario(datos.getRolDestinatario());
            a.setLeida(datos.getLeida());
            return ResponseEntity.ok(repository.save(a));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar alerta")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}