package com.campus.proyecto_springboot.service.Usuario;

import com.campus.proyecto_springboot.model.Usuario;
import com.campus.proyecto_springboot.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsuarioServiceImpl implements UsuarioService{

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Override
    public List<Usuario> findAll(){
        return usuarioRepository.findAll();
    }

    @Override
    public Usuario findById(Long id){
        return usuarioRepository.findById(id).orElse(null);
    }

    @Override
    public Usuario findByDocumento(String documento){
        return usuarioRepository.findByDocumento(documento);
    }

    @Override
    public Usuario save(Usuario usuario){
        return usuarioRepository.save(usuario);
    }

    @Override
    public void deleteById(Long id){
        usuarioRepository.deleteById(id);
    }

}
