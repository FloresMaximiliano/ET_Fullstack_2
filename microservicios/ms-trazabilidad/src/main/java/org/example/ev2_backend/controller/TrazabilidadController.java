package org.example.ev2_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.ev2_backend.model.RegistroTrazabilidad;
import org.example.ev2_backend.repository.RegistroTrazabilidadRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trazabilidad")
@Tag(name = "Trazabilidad de Lotes", description = "Genealogía completa desde materia prima hasta despacho")
public class TrazabilidadController {

    private final RegistroTrazabilidadRepository repository;

    public TrazabilidadController(RegistroTrazabilidadRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Operation(summary = "Listar historial general de trazabilidad")
    public List<RegistroTrazabilidad> listar() {
        return repository.findAll();
    }

    @GetMapping("/lote/{codigoLote}")
    @Operation(summary = "Rastrear genealogía completa de un lote específico")
    public List<RegistroTrazabilidad> rastrearPorLote(@PathVariable String codigoLote) {
        return repository.findByCodigoLoteIgnoreCase(codigoLote);
    }

    @PostMapping
    @Operation(summary = "Registrar eslabón de trazabilidad")
    public RegistroTrazabilidad crear(@RequestBody RegistroTrazabilidad registro) {
        return repository.save(registro);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar registro de trazabilidad")
    public ResponseEntity<RegistroTrazabilidad> actualizar(@PathVariable Long id, @RequestBody RegistroTrazabilidad datos) {
        return repository.findById(id).map(r -> {
            r.setCodigoLote(datos.getCodigoLote());
            r.setNumeroOrden(datos.getNumeroOrden());
            r.setMateriaPrimaCodigo(datos.getMateriaPrimaCodigo());
            r.setLineaProduccion(datos.getLineaProduccion());
            r.setOperarioResponsable(datos.getOperarioResponsable());
            r.setTecnicoInspector(datos.getTecnicoInspector());
            r.setClienteDestino(datos.getClienteDestino());
            r.setFechaMovimiento(datos.getFechaMovimiento());
            return ResponseEntity.ok(repository.save(r));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar registro de trazabilidad")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}