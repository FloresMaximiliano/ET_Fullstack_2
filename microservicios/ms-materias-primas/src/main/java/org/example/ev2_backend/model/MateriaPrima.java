package org.example.ev2_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MateriaPrima {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String codigoInsumo;  // Ej: MP-ALG-01
    private String nombre;        // Ej: Fibra Algodón Peinado
    private String proveedor;
    private String loteProveedor;
    private Double cantidadKg;
    private String loteAsignado;  // Ej: LOT-2026-001
}