package org.example.ev2_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Auditoria {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String codigoAuditoria; // Ej: AUD-2026-01
    private String normaEvaluada;   // Ej: ISO 9001 - Control Textil
    private String fechaAuditoria;
    private String hallazgo;
    private String planCierre;
    private String estado;          // Cumple | Observación Abierta | Cerrada
}