package org.example.ev2_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class NoConformidad {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String codigoLote;
    private String parametroAfectado; // Ej: CAL001 Gramaje
    private String descripcionDefecto;
    private String accionCorrectiva;
    private String responsable;
    private String estado;            // Abierta | Corregido | Escalada
}