package com.campus.proyecto_springboot.service.MovimientoInventario;

import com.campus.proyecto_springboot.model.MovimientoInventario;
import com.campus.proyecto_springboot.model.Producto;
import com.campus.proyecto_springboot.repository.MovimientoInventarioRepository;
import com.campus.proyecto_springboot.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MovimientoInventarioServiceImpl implements MovimientoInventarioService{

    @Autowired
    private MovimientoInventarioRepository movimientoInventarioRepository;

    @Override
    public List<MovimientoInventario> findAll(){
        return movimientoInventarioRepository.findAll();
    }

    @Override
    public MovimientoInventario findById(Long id){
        return movimientoInventarioRepository.findById(id).orElse(null);
    }

    @Override
    public List<MovimientoInventario> findByUsuarioResponsable(String nombre){
        return movimientoInventarioRepository.findByUsuarioResponsable(nombre);
    }

    @Override
    public MovimientoInventario save(MovimientoInventario movimientoInventario){
        return movimientoInventarioRepository.save(movimientoInventario);
    }

    @Override
    public void deleteById(Long id){
        movimientoInventarioRepository.deleteById(id);
    }

}
