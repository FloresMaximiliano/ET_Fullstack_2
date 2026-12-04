package org.example.ev2_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Devolucion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String codigoLote;
    private String clienteRut;
    private String motivoDevolucion;
    private Integer cantidadDevuelta;
    private Double montoReembolsoClp;
    private String estadoReclamo; // Recibido | En Análisis | Resuelto
}