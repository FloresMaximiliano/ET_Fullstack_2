package org.example.ev2_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.ev2_backend.model.MateriaPrima;
import org.example.ev2_backend.repository.MateriaPrimaRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materias-primas")
@Tag(name = "Materias Primas", description = "Control de insumos textiles y asignación a lotes")
public class MateriaPrimaController {

    private final MateriaPrimaRepository repository;

    public MateriaPrimaController(MateriaPrimaRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Operation(summary = "Listar materias primas registradas")
    public List<MateriaPrima> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar materia prima por ID")
    public ResponseEntity<MateriaPrima> obtener(@PathVariable Long id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Registrar ingreso o asignación de materia prima")
    public MateriaPrima crear(@RequestBody MateriaPrima mp) {
        return repository.save(mp);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar stock o lote asignado de materia prima")
    public ResponseEntity<MateriaPrima> actualizar(@PathVariable Long id, @RequestBody MateriaPrima datos) {
        return repository.findById(id).map(mp -> {
            mp.setCodigoInsumo(datos.getCodigoInsumo());
            mp.setNombre(datos.getNombre());
            mp.setProveedor(datos.getProveedor());
            mp.setLoteProveedor(datos.getLoteProveedor());
            mp.setCantidadKg(datos.getCantidadKg());
            mp.setLoteAsignado(datos.getLoteAsignado());
            return ResponseEntity.ok(repository.save(mp));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar registro de materia prima")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}