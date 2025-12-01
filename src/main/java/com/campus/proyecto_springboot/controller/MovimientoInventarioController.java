package com.campus.proyecto_springboot.controller;

import com.campus.proyecto_springboot.model.MovimientoInventario;
import com.campus.proyecto_springboot.service.MovimientoInventario.MovimientoInventarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/movimientoInventario")
public class MovimientoInventarioController {

    @Autowired
    private MovimientoInventarioService movimientoInventarioService;

    //obtener todos los movimientos
    @GetMapping
    public ResponseEntity<List<MovimientoInventario>> getAll(){
        return ResponseEntity.ok(movimientoInventarioService.findAll());
    }

    //obtener movimientos por id
    @GetMapping("/{id}")
    public ResponseEntity<MovimientoInventario> getById(@PathVariable Long id){
        MovimientoInventario movimientoInventario = movimientoInventarioService.findById(id);

        if(movimientoInventario == null){
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(movimientoInventario);
    }

    // Obtener producto por ususario responsable - no

    // crear nuevo movimiento
    @PostMapping
    public ResponseEntity<MovimientoInventario> create(@RequestBody MovimientoInventario movimientoInventario){
        MovimientoInventario nuevo = movimientoInventarioService.save(movimientoInventario);
        return ResponseEntity.ok(movimientoInventario);
    }

    //actualizar por id
    @PutMapping("/{id}")
    public ResponseEntity<MovimientoInventario> actualizar(@PathVariable Long id,@RequestBody MovimientoInventario movimientoActualizado ){
        MovimientoInventario existente = movimientoInventarioService.findById(id);

        if(existente == null){
            return ResponseEntity.notFound().build();

        }

        existente.setTipoMovimiento(movimientoActualizado.getTipoMovimiento());
        existente.setDetalles(movimientoActualizado.getDetalles());
        existente.setBodegaDestino(movimientoActualizado.getBodegaDestino());
        existente.setBodegaOrigen(movimientoActualizado.getBodegaOrigen());
        existente.setFecha(movimientoActualizado.getFecha());
        existente.setDetalles(movimientoActualizado.getDetalles());

        MovimientoInventario actualizado = movimientoInventarioService.save(existente);
        return ResponseEntity.ok(actualizado);
    }

    //eliminar por id
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> borrar(@PathVariable Long id){
        MovimientoInventario existente = movimientoInventarioService.findById(id);

        if (existente == null){
            return ResponseEntity.notFound().build();
        }
        movimientoInventarioService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

}
