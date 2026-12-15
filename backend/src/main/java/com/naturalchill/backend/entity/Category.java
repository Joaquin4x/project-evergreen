package com.naturalchill.backend.entity;
import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "categories")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    /** Frase corta que acompaña a la categoría en la home. */
    @Column(length = 160)
    private String description;

    /** Foto de la tarjeta en la home ("/images/archivo" o URL). Sin foto se usa la de un producto. */
    private String imageUrl;

    /** Se muestra en la sección "Categorías" de la home. */
    @Builder.Default
    @Column(nullable = false, columnDefinition = "bit default 0")
    private Boolean showOnHome = false;

    @PrePersist
    public void prePersist() {
        if (showOnHome == null) {
            showOnHome = false;
        }
    }
}
