package org.example.ev2_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.ev2_backend.model.DisposicionMerma;
import org.example.ev2_backend.repository.DisposicionMermaRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/disposicion")
@Tag(name = "Disposición y Mermas", description = "Destino final de lotes rechazados y cálculo de pérdidas CLP")
public class DisposicionMermaController {

    private final DisposicionMermaRepository repository;

    public DisposicionMermaController(DisposicionMermaRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Operation(summary = "Listar disposiciones y mermas registradas")
    public List<DisposicionMerma> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener disposición por ID")
    public ResponseEntity<DisposicionMerma> obtener(@PathVariable Long id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Registrar disposición final de lote rechazado")
    public DisposicionMerma crear(@RequestBody DisposicionMerma disposicion) {
        return repository.save(disposicion);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar destino final o valorización de merma")
    public ResponseEntity<DisposicionMerma> actualizar(@PathVariable Long id, @RequestBody DisposicionMerma datos) {
        return repository.findById(id).map(d -> {
            d.setCodigoLote(datos.getCodigoLote());
            d.setMotivoRechazo(datos.getMotivoRechazo());
            d.setDestinoFinal(datos.getDestinoFinal());
            d.setUnidadesPerdidas(datos.getUnidadesPerdidas());
            d.setCostoPerdidaClp(datos.getCostoPerdidaClp());
            d.setAutorizadoPor(datos.getAutorizadoPor());
            return ResponseEntity.ok(repository.save(d));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar registro de disposición")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}