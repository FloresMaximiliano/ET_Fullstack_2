package org.example.ev2_backend.repository;

import org.example.ev2_backend.model.OrdenProduccion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrdenProduccionRepository extends JpaRepository<OrdenProduccion, Long> {
}