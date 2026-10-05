# Correctif backend à appliquer (une seule fois)

Le backend actuel a un défaut qui se voit dès que l'app mobile reste ouverte plus de
15 minutes : quand le token d'accès **expire**, `JwtAuthFilter` lève une exception
(`ExpiredJwtException`) que personne n'attrape. Le serveur répond alors **500** au lieu
de **401**, et l'app ne sait pas qu'elle doit utiliser son refresh token.

Le correctif 1 est **obligatoire**. Les correctifs 2 et 3 sont recommandés.

---

## 1. `security/JwtAuthFilter.java` — remplacer le fichier au complet

```java
package com.example.internsearch.security;

import com.example.internsearch.service.CustomUserDetailsService;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Lit le header Authorization, valide le JWT et peuple le SecurityContext.
 * Un token expiré, mal formé, ou appartenant à un utilisateur supprimé ne fait plus
 * planter la requête : elle continue simplement sans authentification, et Spring
 * Security répond 401 sur les routes protégées.
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    public JwtAuthFilter(JwtService jwtService, CustomUserDetailsService userDetailsService) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                     HttpServletResponse response,
                                     FilterChain filterChain) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            try {
                authenticate(authHeader.substring(7), request);
            } catch (JwtException | IllegalArgumentException | UsernameNotFoundException e) {
                SecurityContextHolder.clearContext();
            }
        }

        // Appelé en dehors du try : une erreur plus loin dans la chaîne ne doit pas être avalée ici.
        filterChain.doFilter(request, response);
    }

    private void authenticate(String token, HttpServletRequest request) {
        if (jwtService.isRefreshToken(token)) {
            return; // un refresh token n'ouvre jamais l'accès à l'API
        }

        String username = jwtService.extractUsername(token);

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            if (jwtService.isTokenValid(token, userDetails)) {
                UsernamePasswordAuthenticationToken authToken =
                        new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }
    }
}
```

---

## 2. `security/SecurityConfig.java` — répondre 401 (et non 403) quand on n'est pas connecté

Ajoute ces deux imports :

```java
import org.springframework.http.HttpStatus;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
```

Puis, dans `filterChain(...)`, juste **avant** `.authorizeHttpRequests(...)` :

```java
            .exceptionHandling(handling -> handling
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            )
```

---

## 3. `exception/GlobalExceptionHandler.java` — un refresh token expiré répond 401

Ajoute l'import :

```java
import io.jsonwebtoken.JwtException;
```

Puis cette méthode dans la classe, avant `handleGeneric` :

```java
    @ExceptionHandler(JwtException.class)
    public ResponseEntity<Map<String, Object>> handleJwt(JwtException ex) {
        return buildResponse(HttpStatus.UNAUTHORIZED, "Token invalide ou expiré");
    }
```

---

## Comment vérifier que ça marche

1. Dans `application.properties`, mets temporairement `app.jwt.expiration-ms=20000` (20 secondes).
2. Connecte-toi dans l'app, attends 30 secondes, puis tire la liste vers le bas pour la rafraîchir.
3. La liste doit se recharger sans te redemander de te connecter : l'app a utilisé son refresh token.
4. Remets `app.jwt.expiration-ms=900000` ensuite.
