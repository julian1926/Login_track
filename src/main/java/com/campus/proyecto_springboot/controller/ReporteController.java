package com.campus.proyecto_springboot.controller;

import com.campus.proyecto_springboot.dto.ResumenGeneralDTO;
import com.campus.proyecto_springboot.model.MovimientoInventario;
import com.campus.proyecto_springboot.model.Producto;
import com.campus.proyecto_springboot.model.TipoMovimiento;
import com.campus.proyecto_springboot.service.Reporte.ReporteService;
import com.campus.proyecto_springboot.service.Reporte.ReporteServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/reportes")
public class ReporteController {

    @Autowired
    private ReporteService reporteService;

    @Autowired
    private ReporteServiceImpl reporteServiceImpl;

    @GetMapping("/resumen")
    public ResponseEntity<ResumenGeneralDTO> obtenerResumen() {
        ResumenGeneralDTO resumen = reporteService.obtenerResumenGeneral();
        return ResponseEntity.ok(resumen);
    }

    @GetMapping("/inventario")
    public List<Producto> reporteInventario(
            @RequestParam(required = false) String nombre,
            @RequestParam(required = false) Integer stockMin,
            @RequestParam(required = false) Integer stockMax
    ) {
        return reporteServiceImpl.reporteInventario(nombre, stockMin, stockMax);
    }

    @GetMapping("/movimientos")
    public List<MovimientoInventario> reporteMovimientos(
            @RequestParam(required = false) TipoMovimiento tipoMovimiento,
            @RequestParam(required = false) LocalDate desde,
            @RequestParam(required = false) LocalDate hasta,
            @RequestParam(required = false) Long detalles
    ) {
        return reporteServiceImpl.reporteMovimientos(tipoMovimiento, desde, hasta, detalles);
    }
}
