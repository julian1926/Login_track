package com.campus.proyecto_springboot.repository;

import com.campus.proyecto_springboot.model.Auditoria;
import com.campus.proyecto_springboot.model.TipoOperacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditoriaRepository extends JpaRepository<Auditoria, Long> {
    List<Auditoria> findByUsuarioResponsable_Documento(String documento);

    List<Auditoria> findByTipoOperacion(TipoOperacion tipoOperacion);
}
