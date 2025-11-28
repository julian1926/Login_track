package com.campus.proyecto_springboot.service.Bodega;

import com.campus.proyecto_springboot.model.Bodega;
import com.campus.proyecto_springboot.model.Producto;
import com.campus.proyecto_springboot.repository.BodegaRepository;
import com.campus.proyecto_springboot.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BodegaServiceImpl implements BodegaService{

    @Autowired
    private BodegaRepository bodegaRepository;

    @Override
    public List<Bodega> findAll(){
        return bodegaRepository.findAll();
    }

    @Override
    public Bodega findById(Long id){
        return bodegaRepository.findById(id).orElse(null);
    }

    @Override
    public Bodega findByNombre(String nombre){
        return bodegaRepository.findByNombre(nombre);
    }

    @Override
    public Bodega save(Bodega bodega){
        return bodegaRepository.save(bodega);
    }

    @Override
    public void deleteById(Long id){
        bodegaRepository.deleteById(id);
    }

}
