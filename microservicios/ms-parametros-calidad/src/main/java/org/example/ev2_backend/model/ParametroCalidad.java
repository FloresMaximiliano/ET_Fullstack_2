package org.example.ev2_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ParametroCalidad {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String codigo;       // Ej: CAL001
    private String nombre;       // Ej: Gramaje
    private String tipoProducto; // Tela | Prenda
    private Double valorMinimo;
    private Double valorMaximo;
    private String unidad;       // g/m², kg, %, cm, cm²
}