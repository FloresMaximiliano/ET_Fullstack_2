package org.example.ev2_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegistroTrazabilidad {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String codigoLote;
    private String numeroOrden;
    private String materiaPrimaCodigo;
    private String lineaProduccion;
    private String operarioResponsable;
    private String tecnicoInspector;
    private String clienteDestino;
    private String fechaMovimiento;
}