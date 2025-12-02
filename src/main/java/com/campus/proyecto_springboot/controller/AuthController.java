package com.campus.proyecto_springboot.controller;


import com.campus.proyecto_springboot.dto.LoginRequest;
import com.campus.proyecto_springboot.dto.RegisterRequest;
import com.campus.proyecto_springboot.model.Usuario;
import com.campus.proyecto_springboot.service.JwtUtil;
import com.campus.proyecto_springboot.service.Usuario.UsuarioService;
import com.campus.proyecto_springboot.service.Usuario.UsuarioServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UsuarioServiceImpl usuarioService;
    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public Usuario register(@RequestBody RegisterRequest request){
        return usuarioService.register(
                request.getNombre(),
                request.getPassword(),
                request.getDocumento(),
                request.getRole()
        );
    }

    @PostMapping("/login")
    public String login(@RequestBody LoginRequest request){
        Usuario u = usuarioService.findByDocumento(request.getDocumento());

        if (u == null || !usuarioService.checkPassword(request.getPassword(), u.getPassword())){
            throw new RuntimeException("Credenciales invalidas");
        }

        return jwtUtil.generateToken(u.getDocumento(), u.getRole());
    }
}