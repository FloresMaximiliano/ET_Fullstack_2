package org.example.ev2_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.ev2_backend.model.OrdenProduccion;
import org.example.ev2_backend.repository.OrdenProduccionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ordenes")
@Tag(name = "Órdenes de Producción", description = "Planificación de fabricación en líneas 1 a 4")
public class OrdenProduccionController {

    private final OrdenProduccionRepository repository;

    public OrdenProduccionController(OrdenProduccionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Operation(summary = "Listar órdenes de producción")
    public List<OrdenProduccion> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar orden de producción por ID")
    public ResponseEntity<OrdenProduccion> obtener(@PathVariable Long id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Crear nueva orden de producción")
    public OrdenProduccion crear(@RequestBody OrdenProduccion orden) {
        return repository.save(orden);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar avance o línea de orden de producción")
    public ResponseEntity<OrdenProduccion> actualizar(@PathVariable Long id, @RequestBody OrdenProduccion datos) {
        return repository.findById(id).map(o -> {
            o.setNumeroOrden(datos.getNumeroOrden());
            o.setProductoCodigo(datos.getProductoCodigo());
            o.setCantidadMeta(datos.getCantidadMeta());
            o.setLineaAsignada(datos.getLineaAsignada());
            o.setSupervisor(datos.getSupervisor());
            o.setEstado(datos.getEstado());
            return ResponseEntity.ok(repository.save(o));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar orden de producción")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}