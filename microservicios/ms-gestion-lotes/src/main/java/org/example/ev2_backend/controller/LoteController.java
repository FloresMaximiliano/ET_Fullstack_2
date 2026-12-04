package org.example.ev2_backend.controller;

import jakarta.validation.Valid;
import org.example.ev2_backend.model.Lote;
import org.example.ev2_backend.repository.LoteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lotes")
public class LoteController {

    private final LoteRepository loteRepository;

    public LoteController(LoteRepository loteRepository) {
        this.loteRepository = loteRepository;
    }

    @GetMapping
    public List<Lote> listarTodos() {
        return loteRepository.findAll();
    }

    @GetMapping("/{codigo}")
    public ResponseEntity<Object> buscarPorCodigo(
            @PathVariable String codigo,
            @RequestParam(required = false) String linea) {

        return loteRepository.findByCodeIgnoreCase(codigo)
                .map(lote -> {
                    Map<String, Object> respuesta = new HashMap<>();
                    respuesta.put("codigo", lote.getCode());
                    respuesta.put("linea", linea != null ? linea : lote.getLinea());
                    respuesta.put("estado", lote.getStatus());
                    respuesta.put("resultado", lote.getObs() != null && !lote.getObs().isEmpty()
                            ? lote.getObs()
                            : "Dentro de los parámetros establecidos.");
                    return ResponseEntity.ok((Object) respuesta);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Object> crear(@Valid @RequestBody Lote lote) {
        if (loteRepository.findByCodeIgnoreCase(lote.getCode()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Ya existe un lote registrado con el código " + lote.getCode()));
        }
        if (lote.getLinea() == null || lote.getLinea().isBlank()) {
            lote.setLinea("Línea 1");
        }
        aplicarReglasCalidad(lote);
        return ResponseEntity.status(HttpStatus.CREATED).body(loteRepository.save(lote));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Object> actualizar(@PathVariable Long id, @Valid @RequestBody Lote datos) {
        return loteRepository.findById(id)
                .map(lote -> {
                    lote.setCode(datos.getCode());
                    lote.setStatus(datos.getStatus());
                    lote.setHumedad(datos.getHumedad());
                    lote.setGramaje(datos.getGramaje());
                    lote.setResistencia(datos.getResistencia());
                    lote.setObs(datos.getObs());
                    aplicarReglasCalidad(lote);
                    return ResponseEntity.ok((Object) loteRepository.save(lote));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!loteRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        loteRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void aplicarReglasCalidad(Lote lote) {
        List<String> desviaciones = new ArrayList<>();

        if (lote.getHumedad() < 4.0 || lote.getHumedad() > 14.0) {
            desviaciones.add("Humedad fuera de estándar óptimo (4% - 14%): " + lote.getHumedad() + "%");
        }
        if (lote.getGramaje() < 80.0 || lote.getGramaje() > 600.0) {
            desviaciones.add("Gramaje fuera de estándar textil (80 - 600 g/m²): " + lote.getGramaje() + " g/m²");
        }
        if ("Baja".equalsIgnoreCase(lote.getResistencia())) {
            desviaciones.add("Resistencia mecánica Baja");
        }

        if (!desviaciones.isEmpty()) {
            if (lote.getStatus() == null || "Aprobado".equalsIgnoreCase(lote.getStatus())) {
                lote.setStatus("Observado");
            }
            String detalle = String.join(" | ", desviaciones);
            lote.setObs(lote.getObs() == null || lote.getObs().isBlank()
                    ? detalle
                    : lote.getObs() + " (" + detalle + ")");
        } else if (lote.getStatus() == null || lote.getStatus().isBlank()) {
            lote.setStatus("Aprobado");
        }
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, Object> manejarErroresValidacion(MethodArgumentNotValidException ex) {
        List<String> errores = ex.getBindingResult().getFieldErrors()
                .stream()
                .map(err -> err.getDefaultMessage())
                .toList();
        return Map.of(
                "message", String.join(" ", errores),
                "errores", errores
        );
    }
}