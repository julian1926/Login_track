package com.campus.proyecto_springboot.service.Producto;

import com.campus.proyecto_springboot.model.Producto;
import com.campus.proyecto_springboot.model.Usuario;
import com.campus.proyecto_springboot.repository.ProductoRepository;
import com.campus.proyecto_springboot.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductoServiceImpl implements ProductoService{
    @Autowired
    private ProductoRepository productoRepository;

    @Override
    public List<Producto> findAll(){
        return productoRepository.findAll();
    }

    @Override
    public Producto findById(Long id){
        return productoRepository.findById(id).orElse(null);
    }

    @Override
    public Producto findByNombre(String nombre){
        return productoRepository.findByNombre(nombre);
    }

    @Override
    public Producto save(Producto producto){
        return productoRepository.save(producto);
    }

    @Override
    public void deleteById(Long id){
        productoRepository.deleteById(id);
    }

    @Override
    public List<Producto> findByStockLessThan(Integer limite) {
        return productoRepository.findByStockLessThan(limite);
    }
}
