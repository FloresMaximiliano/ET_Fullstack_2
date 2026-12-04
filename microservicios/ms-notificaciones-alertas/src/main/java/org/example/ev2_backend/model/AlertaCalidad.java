package org.example.ev2_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AlertaCalidad {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String codigoLote;
    private String lineaProduccion;
    private String severidad;       // Alta | Media | Crítica
    private String mensaje;
    private String rolDestinatario; // SUPERVISOR | JEFE_CALIDAD
    private Boolean leida;
}