package org.example.ev2_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrdenProduccion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String numeroOrden;    // Ej: OP-2026-104
    private String productoCodigo; // PR001..PR005
    private Integer cantidadMeta;
    private String lineaAsignada;  // Línea 1..4
    private String supervisor;
    private String estado;         // Planificada | En Proceso | Finalizada
}