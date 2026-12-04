package org.example.ev2_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Cliente {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String rut;
    private String razonSocial;
    private String contactoEmail;
    private String telefono;
    private String ultimoLoteDespachado;
}