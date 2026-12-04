package org.example.ev2_backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "lotes")
public class Lote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "El código del lote es obligatorio.")
    @Column(unique = true, nullable = false)
    private String code;

    private String status;

    @NotNull(message = "La humedad es obligatoria.")
    @DecimalMin(value = "0.0", message = "La humedad no puede ser menor a 0%.")
    @DecimalMax(value = "100.0", message = "La humedad no puede superar el 100%.")
    private Double humedad;

    @NotNull(message = "El gramaje es obligatorio.")
    @DecimalMin(value = "30.0", message = "El gramaje mínimo permitido es 30 g/m².")
    @DecimalMax(value = "1200.0", message = "El gramaje máximo permitido es 1200 g/m².")
    private Double gramaje;

    @Pattern(regexp = "^(Alta|Media|Baja)$", message = "La resistencia debe ser Alta, Media o Baja.")
    private String resistencia;

    private String obs;
    private String linea;
    private String productoNombre;

    public Lote() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Double getHumedad() { return humedad; }
    public void setHumedad(Double humedad) { this.humedad = humedad; }

    public Double getGramaje() { return gramaje; }
    public void setGramaje(Double gramaje) { this.gramaje = gramaje; }

    public String getResistencia() { return resistencia; }
    public void setResistencia(String resistencia) { this.resistencia = resistencia; }

    public String getObs() { return obs; }
    public void setObs(String obs) { this.obs = obs; }

    public String getLinea() { return linea; }
    public void setLinea(String linea) { this.linea = linea; }

    public String getProductoNombre() { return productoNombre; }
    public void setProductoNombre(String productoNombre) { this.productoNombre = productoNombre; }
}