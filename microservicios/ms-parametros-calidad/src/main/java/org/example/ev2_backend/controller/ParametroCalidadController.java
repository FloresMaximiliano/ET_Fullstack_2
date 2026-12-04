package org.example.ev2_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.ev2_backend.model.ParametroCalidad;
import org.example.ev2_backend.repository.ParametroCalidadRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/parametros")
@Tag(name = "Parámetros de Calidad", description = "Gestión de rangos aceptables CAL001-CAL005")
public class ParametroCalidadController {

    private final ParametroCalidadRepository repository;

    public ParametroCalidadController(ParametroCalidadRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Operation(summary = "Listar todos los parámetros de calidad")
    public List<ParametroCalidad> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener parámetro por ID")
    public ResponseEntity<ParametroCalidad> obtener(@PathVariable Long id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Registrar nuevo parámetro de calidad")
    public ParametroCalidad crear(@RequestBody ParametroCalidad parametro) {
        return repository.save(parametro);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar rangos de un parámetro")
    public ResponseEntity<ParametroCalidad> actualizar(@PathVariable Long id, @RequestBody ParametroCalidad datos) {
        return repository.findById(id).map(p -> {
            p.setCodigo(datos.getCodigo());
            p.setNombre(datos.getNombre());
            p.setTipoProducto(datos.getTipoProducto());
            p.setValorMinimo(datos.getValorMinimo());
            p.setValorMaximo(datos.getValorMaximo());
            p.setUnidad(datos.getUnidad());
            return ResponseEntity.ok(repository.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar parámetro de calidad")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}