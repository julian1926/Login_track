 package com.campus.proyecto_springboot.controller;

import com.campus.proyecto_springboot.exception.InvalidInputException;
import com.campus.proyecto_springboot.exception.ResourceNotFoundException;
import com.campus.proyecto_springboot.model.Producto;
import com.campus.proyecto_springboot.service.Producto.ProductoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/productos")
public class ProductoController {

    @Autowired
    private ProductoService productoService;

    // Obtener todos los productos
    @GetMapping
    public ResponseEntity<List<Producto>> getAll(){
        return ResponseEntity.ok(productoService.findAll());
    }

    // Obtener producto por ID
    @GetMapping("/{id}")
    public ResponseEntity<Producto> getById(@PathVariable Long id){
        Producto producto = productoService.findById(id);

        if (producto == null){
            // Lanza la excepción si el producto no es encontrado
            throw new ResourceNotFoundException("Producto no encontrado con id: " + id);
        }
        return ResponseEntity.ok(producto);
    }

    // Obtener producto por nombre
    @GetMapping("/nombre/{nombre}")
    public ResponseEntity<Producto> getByNombre(@PathVariable String nombre){
        Producto producto = productoService.findByNombre(nombre);

        if (producto == null){
            // Lanza la excepción si el producto no es encontrado
            throw new ResourceNotFoundException("Producto no encontrado con nombre: " + nombre);
        }
        return ResponseEntity.ok(producto);
    }

    // Crear un nuevo producto
    @PostMapping
    public ResponseEntity<Producto> create(@RequestBody Producto producto){
        // Validación para comprobar que el nombre y categoría no sean nulos, por ejemplo
        if (producto.getNombre() == null || producto.getCategoria() == null) {
            throw new InvalidInputException("Nombre y categoría son obligatorios.");
        }

        Producto nuevo = productoService.save(producto);
        return ResponseEntity.status(HttpStatus.CREATED).body(nuevo);
    }

    // Actualizar producto por ID
    @PutMapping("/{id}")
    public ResponseEntity<Producto> update(@PathVariable Long id, @RequestBody Producto datosActualizados){
        Producto existente = productoService.findById(id);

        if (existente == null){
            // Lanza la excepción si el producto no existe
            throw new ResourceNotFoundException("Producto no encontrado con id: " + id);
        }

        existente.setNombre(datosActualizados.getNombre());
        existente.setCategoria(datosActualizados.getCategoria());
        existente.setPrecio(datosActualizados.getPrecio());
        existente.setStock(datosActualizados.getStock());

        Producto actualizado = productoService.save(existente);
        return ResponseEntity.ok(actualizado);
    }

    // Eliminar producto por ID
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id){
        Producto existente = productoService.findById(id);

        if (existente == null){
            // Lanza la excepción si el producto no existe
            throw new ResourceNotFoundException("Producto no encontrado con id: " + id);
        }
        productoService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stock-bajo")
    public ResponseEntity<List<Producto>> productosConStockBajo(
            @RequestParam(defaultValue = "10") Integer limite) {

        List<Producto> productos = productoService.findByStockLessThan(limite);
        return ResponseEntity.ok(productos);
    }
}

