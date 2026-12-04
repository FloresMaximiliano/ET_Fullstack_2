package org.example.ev2_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.ev2_backend.model.Devolucion;
import org.example.ev2_backend.repository.DevolucionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/devoluciones")
@Tag(name = "Devoluciones Post-Venta", description = "Registro de reclamos de clientes asociados a lotes")
public class DevolucionController {

    private final DevolucionRepository repository;

    public DevolucionController(DevolucionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Operation(summary = "Listar devoluciones registradas")
    public List<Devolucion> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener devolución por ID")
    public ResponseEntity<Devolucion> obtener(@PathVariable Long id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Registrar devolución de cliente")
    public Devolucion crear(@RequestBody Devolucion devolucion) {
        return repository.save(devolucion);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar estado de análisis de devolución")
    public ResponseEntity<Devolucion> actualizar(@PathVariable Long id, @RequestBody Devolucion datos) {
        return repository.findById(id).map(d -> {
            d.setCodigoLote(datos.getCodigoLote());
            d.setClienteRut(datos.getClienteRut());
            d.setMotivoDevolucion(datos.getMotivoDevolucion());
            d.setCantidadDevuelta(datos.getCantidadDevuelta());
            d.setMontoReembolsoClp(datos.getMontoReembolsoClp());
            d.setEstadoReclamo(datos.getEstadoReclamo());
            return ResponseEntity.ok(repository.save(d));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar devolución")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}