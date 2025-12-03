package com.campus.proyecto_springboot.service.MovimientoInventario;

import com.campus.proyecto_springboot.exception.InvalidInputException;
import com.campus.proyecto_springboot.exception.ResourceNotFoundException;
import com.campus.proyecto_springboot.model.*;
import com.campus.proyecto_springboot.repository.MovimientoInventarioRepository;
import com.campus.proyecto_springboot.repository.ProductoRepository;
import com.campus.proyecto_springboot.repository.UsuarioRepository;
import com.campus.proyecto_springboot.security.CurrentUserService;
import com.campus.proyecto_springboot.service.Auditoria.AuditoriaContextService;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MovimientoInventarioServiceImpl implements MovimientoInventarioService {

    @Autowired
    private MovimientoInventarioRepository movimientoInventarioRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private CurrentUserService currentUserService;

    @Autowired
    private AuditoriaContextService auditoriaContextService;

    @Override
    public List<MovimientoInventario> findAll() {
        return movimientoInventarioRepository.findAll();
    }

    @Override
    public MovimientoInventario findById(Long id) {
        return movimientoInventarioRepository.findById(id).orElse(null);
    }

    /**
     * Registra un nuevo movimiento de inventario y actualiza el stock de los productos.
     * IMPORTANTE: pensado para ALTAS (movimientos nuevos). Si llamas a este método con un id != null,
     * no se recalcula el stock (para evitar inconsistencias).
     */
    @Override
    @Transactional
    public MovimientoInventario save(MovimientoInventario movimientoInventario) {

        Long userId = currentUserService.getCurrentUserId();
        auditoriaContextService.setUsuarioActual(userId);
        // Solo aplicamos lógica de stock cuando es un movimiento nuevo
        if (movimientoInventario.getId() != null) {
            // Si quieres, aquí puedes lanzar excepción para prohibir actualizaciones:
            // throw new InvalidInputException("No se permite modificar movimientos ya registrados");
            return movimientoInventarioRepository.save(movimientoInventario);
        }

        // Validar tipo de movimiento
        if (movimientoInventario.getTipoMovimiento() == null) {
            throw new InvalidInputException("El tipo de movimiento es obligatorio.");
        }

        TipoMovimiento tipo = movimientoInventario.getTipoMovimiento();

        // Validar bodegas según el tipo
        switch (tipo) {
            case ENTRADA -> {
                if (movimientoInventario.getBodegaDestino() == null) {
                    throw new InvalidInputException("La bodega destino es obligatoria para movimientos de ENTRADA.");
                }
            }
            case SALIDA -> {
                if (movimientoInventario.getBodegaOrigen() == null) {
                    throw new InvalidInputException("La bodega origen es obligatoria para movimientos de SALIDA.");
                }
            }
            case TRANSFERENCIA -> {
                if (movimientoInventario.getBodegaOrigen() == null ||
                        movimientoInventario.getBodegaDestino() == null) {
                    throw new InvalidInputException("La bodega origen y destino son obligatorias para TRANSFERENCIA.");
                }
            }
        }

        // Asignar fecha si no viene
        if (movimientoInventario.getFecha() == null) {
            movimientoInventario.setFecha(LocalDateTime.now());
        }

        // Asignar usuario responsable desde el contexto de seguridad si no viene
        if (movimientoInventario.getUsuarioResponsable() == null) {
            Usuario actual = obtenerUsuarioActual();
            if (actual == null) {
                throw new InvalidInputException("No se pudo determinar el usuario responsable del movimiento.");
            }
            movimientoInventario.setUsuarioResponsable(actual);
        }

        // Validar que tenga al menos un detalle
        if (movimientoInventario.getDetalles() == null ||
                movimientoInventario.getDetalles().isEmpty()) {
            throw new InvalidInputException("El movimiento debe tener al menos un producto en los detalles.");
        }

        // Procesar cada detalle: actualizar stock y setear la relación inversa
        for (DetalleMovimiento detalle : movimientoInventario.getDetalles()) {

            if (detalle.getProducto() == null || detalle.getProducto().getId() == null) {
                throw new InvalidInputException("Cada detalle debe tener un producto con id.");
            }

            Producto producto = productoRepository.findById(detalle.getProducto().getId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Producto no encontrado con id: " + detalle.getProducto().getId()));

            int cantidad = detalle.getCantidad();
            if (cantidad <= 0) {
                throw new InvalidInputException("La cantidad debe ser mayor a cero.");
            }

            // Actualizar stock según el tipo
            switch (tipo) {
                case ENTRADA -> {
                    // ENTRADA: aumenta el stock global
                    producto.setStock(producto.getStock() + cantidad);
                }
                case SALIDA -> {
                    // SALIDA: disminuye stock, validando que haya suficiente
                    if (producto.getStock() < cantidad) {
                        throw new InvalidInputException("Stock insuficiente para el producto con id: " + producto.getId());
                    }
                    producto.setStock(producto.getStock() - cantidad);
                }
                case TRANSFERENCIA -> {
                    // TRANSFERENCIA:
                    // Como no tenemos stock por bodega, no modificamos el stock global.
                    // Solo registramos el movimiento entre bodegas.
                }
            }

            // Guardar el producto con el nuevo stock
            productoRepository.save(producto);

            // Setear la relación inversa para que se guarde el detalle junto al movimiento
            detalle.setMovimiento(movimientoInventario);
            // Aseguramos que el producto del detalle sea el manejado por JPA
            detalle.setProducto(producto);
        }

        // Guardar el movimiento (gracias a cascade, también se guardan los detalles)
        return movimientoInventarioRepository.save(movimientoInventario);
    }

    @Override
    public void deleteById(Long id) {
        Long userId = currentUserService.getCurrentUserId();
        auditoriaContextService.setUsuarioActual(userId);
        movimientoInventarioRepository.deleteById(id);
    }

    @Override
    public List<MovimientoInventario> findByFechaBetween(LocalDateTime desde, LocalDateTime hasta) {
        return movimientoInventarioRepository.findByFechaBetween(desde, hasta);
    }

    /**
     * Obtiene el usuario actual desde el token JWT (SecurityContext).
     */
    private Usuario obtenerUsuarioActual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return null;
        }
        String documento = auth.getName(); // en tu JwtFilter usas documento como "username"
        return usuarioRepository.findByDocumento(documento);
    }
}
