package org.example.ev2_backend.controller;

import org.example.ev2_backend.model.Lote;
import org.example.ev2_backend.repository.LoteRepository;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class InspeccionController {

    private final LoteRepository loteRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    public InspeccionController(LoteRepository loteRepository) {
        this.loteRepository = loteRepository;
    }

    @GetMapping({"/productos", "/inspecciones/productos"})
    public Object obtenerProductos() {
        var parametrosTela = List.of(
                Map.of("id", "gramaje", "codigoCal", "CAL001", "nombre", "Gramaje", "min", 150, "max", 200, "hardMin", 30, "hardMax", 1200, "unidad", "g/m²"),
                Map.of("id", "resistencia", "codigoCal", "CAL002", "nombre", "Resistencia (> 20 kg)", "min", 20.01, "max", 500, "hardMin", 1, "hardMax", 500, "unidad", "kg"),
                Map.of("id", "encogimiento", "codigoCal", "CAL003", "nombre", "Encogimiento (< 3%)", "min", 0, "max", 2.99, "hardMin", 0, "hardMax", 100, "unidad", "%"),
                Map.of("id", "imperfecciones", "codigoCal", "CAL005", "nombre", "Imperfecciones (< 1 cm²)", "min", 0, "max", 0.99, "hardMin", 0, "hardMax", 100, "unidad", "cm²")
        );

        var parametrosPrenda = List.of(
                Map.of("id", "tolerancia", "codigoCal", "CAL004", "nombre", "Tolerancia de medida (± 2 cm)", "min", -2, "max", 2, "hardMin", -20, "hardMax", 20, "unidad", "cm")
        );

        return List.of(
                Map.of("codigo", "PR001", "nombre", "Tela de algodón 100%", "categoria", "Tela", "parametros", parametrosTela),
                Map.of("codigo", "PR002", "nombre", "Tela de poliéster", "categoria", "Tela", "parametros", parametrosTela),
                Map.of("codigo", "PR003", "nombre", "Polera básica", "categoria", "Prenda", "parametros", parametrosPrenda),
                Map.of("codigo", "PR004", "nombre", "Pantalón jean", "categoria", "Prenda", "parametros", parametrosPrenda),
                Map.of("codigo", "PR005", "nombre", "Chaqueta de género", "categoria", "Prenda", "parametros", parametrosPrenda)
        );
    }

    @PostMapping({"/inspecciones", "/inspecciones/inspecciones"})
    @SuppressWarnings("unchecked")
    public ResponseEntity<Object> registrarInspeccion(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Map<String, Object> payload) {

        String codigoLote = payload.get("codigoLote") != null ? payload.get("codigoLote").toString().trim().toUpperCase() : "";
        String linea = payload.get("linea") != null ? payload.get("linea").toString() : "Línea 1";
        String productoCodigo = payload.get("productoCodigo") != null ? payload.get("productoCodigo").toString().toUpperCase() : "";
        var mediciones = (Map<String, Object>) payload.get("mediciones");

        var catalogoNombres = Map.of(
                "PR001", "Tela de algodón 100%",
                "PR002", "Tela de poliéster",
                "PR003", "Polera básica",
                "PR004", "Pantalón jean",
                "PR005", "Chaqueta de género"
        );

        if (codigoLote.isBlank() || !catalogoNombres.containsKey(productoCodigo) || mediciones == null || mediciones.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Código de lote, producto válido (PR001-PR005) y mediciones son obligatorios."));
        }

        var erroresFisicos = new ArrayList<String>();
        var desviaciones = new ArrayList<String>();
        boolean esTela = productoCodigo.equals("PR001") || productoCodigo.equals("PR002");

        double gramajeRegistro = 175.0;

        if (esTela) {
            double gramaje = parsearMedicion(mediciones, "gramaje", 30.0, 1200.0, "Gramaje (30 - 1200 g/m²)", erroresFisicos);
            double resistencia = parsearMedicion(mediciones, "resistencia", 1.0, 500.0, "Resistencia (1 - 500 kg)", erroresFisicos);
            double encogimiento = parsearMedicion(mediciones, "encogimiento", 0.0, 100.0, "Encogimiento (0% - 100%)", erroresFisicos);
            double imperfecciones = parsearMedicion(mediciones, "imperfecciones", 0.0, 100.0, "Imperfecciones (0 - 100 cm²)", erroresFisicos);

            gramajeRegistro = gramaje;

            if (erroresFisicos.isEmpty()) {
                if (gramaje < 150.0 || gramaje > 200.0) desviaciones.add("CAL001 Gramaje fuera de rango (150-200 g/m²)");
                if (resistencia <= 20.0) desviaciones.add("CAL002 Resistencia debe ser > 20 kg");
                if (encogimiento >= 3.0) desviaciones.add("CAL003 Encogimiento debe ser < 3%");
                if (imperfecciones >= 1.0) desviaciones.add("CAL005 Imperfecciones debe ser < 1 cm²");
            }
        } else {
            double tolerancia = parsearMedicion(mediciones, "tolerancia", -20.0, 20.0, "Tolerancia de medida (-20 a 20 cm)", erroresFisicos);
            if (erroresFisicos.isEmpty() && (tolerancia < -2.0 || tolerancia > 2.0)) {
                desviaciones.add("CAL004 Tolerancia de medida fuera de ± 2 cm");
            }
        }

        if (!erroresFisicos.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", String.join(" ", erroresFisicos),
                    "errores", erroresFisicos
            ));
        }

        String estadoEvaluado = desviaciones.isEmpty() ? "Aprobado" : "Rechazado";
        String resistenciaTexto = desviaciones.isEmpty() ? "Alta" : "Baja";
        String observacionFinal = "Inspección " + productoCodigo + " (" + catalogoNombres.get(productoCodigo) + "): " + mediciones
                + (desviaciones.isEmpty() ? " | Conforme" : " | No conforme: " + String.join(", ", desviaciones));

        Lote lote = loteRepository.findByCodeIgnoreCase(codigoLote).orElse(new Lote());
        lote.setCode(codigoLote);
        lote.setLinea(linea);
        lote.setStatus(estadoEvaluado);
        lote.setProductoNombre(catalogoNombres.get(productoCodigo));
        lote.setGramaje(gramajeRegistro);
        if (lote.getHumedad() == null) lote.setHumedad(10.0);
        lote.setResistencia(resistenciaTexto);
        lote.setObs(observacionFinal);
        loteRepository.save(lote);

        // Sincroniza el lote hacia ms-gestion-lotes (8087) para que aparezca en el Panel Admin
        sincronizarConGestionLotes(lote, authHeader);

        return ResponseEntity.ok(Map.of(
                "mensaje", "Inspección registrada",
                "codigoLote", codigoLote,
                "estado", estadoEvaluado
        ));
    }

    @SuppressWarnings("unchecked")
    private void sincronizarConGestionLotes(Lote lote, String authHeader) {
        try {
            String baseUrl = "http://localhost:8087/api/lotes";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            if (authHeader != null && !authHeader.isBlank()) {
                headers.set("Authorization", authHeader);
            }

            Map<String, Object> body = new HashMap<>();
            body.put("code", lote.getCode());
            body.put("status", lote.getStatus());
            body.put("humedad", lote.getHumedad());
            body.put("gramaje", lote.getGramaje());
            body.put("resistencia", lote.getResistencia());
            body.put("obs", lote.getObs());
            body.put("linea", lote.getLinea());

            ResponseEntity<List> listaResp = restTemplate.exchange(
                    baseUrl, HttpMethod.GET, new HttpEntity<>(headers), List.class);

            Long idExistente = null;
            if (listaResp.getBody() != null) {
                for (Object item : listaResp.getBody()) {
                    Map<String, Object> mapItem = (Map<String, Object>) item;
                    if (lote.getCode().equalsIgnoreCase(String.valueOf(mapItem.get("code")))) {
                        idExistente = Long.valueOf(String.valueOf(mapItem.get("id")));
                        break;
                    }
                }
            }

            if (idExistente != null) {
                restTemplate.exchange(baseUrl + "/" + idExistente, HttpMethod.PUT, new HttpEntity<>(body, headers), Object.class);
            } else {
                restTemplate.exchange(baseUrl, HttpMethod.POST, new HttpEntity<>(body, headers), Object.class);
            }
        } catch (Exception e) {
            System.err.println("Aviso: No se pudo sincronizar con ms-gestion-lotes (8087): " + e.getMessage());
        }
    }

    private double parsearMedicion(Map<String, Object> mediciones, String clave, double min, double max, String etiqueta, List<String> errores) {
        Object raw = mediciones.get(clave);
        if (raw == null || raw.toString().isBlank()) {
            errores.add("Falta el valor de " + etiqueta + ".");
            return 0.0;
        }
        try {
            double val = Double.parseDouble(raw.toString());
            if (val < min || val > max) {
                errores.add(etiqueta + " fuera de rango físico permitido.");
            }
            return val;
        } catch (NumberFormatException e) {
            errores.add(etiqueta + " debe ser numérico.");
            return 0.0;
        }
    }
}