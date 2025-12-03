package com.campus.proyecto_springboot.repository;

import com.campus.proyecto_springboot.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Usuario findByDocumento(String documento);
    Usuario findByNombre(String nombre);
}
