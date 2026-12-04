package org.example.ev2_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DisposicionMerma {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String codigoLote;
    private String motivoRechazo;
    private String destinoFinal;     // Reproceso | Segunda Selección | Descarte
    private Integer unidadesPerdidas;
    private Double costoPerdidaClp;
    private String autorizadoPor;
}