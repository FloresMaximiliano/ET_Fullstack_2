package org.example.ev2_backend.repository;

import org.example.ev2_backend.model.RegistroTrazabilidad;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RegistroTrazabilidadRepository extends JpaRepository<RegistroTrazabilidad, Long> {
    List<RegistroTrazabilidad> findByCodigoLoteIgnoreCase(String codigoLote);
}