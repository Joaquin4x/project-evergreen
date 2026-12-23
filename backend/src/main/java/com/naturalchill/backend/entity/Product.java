package com.naturalchill.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import org.hibernate.annotations.BatchSize;
import org.hibernate.annotations.DynamicUpdate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Entity
@Table(name = "products")
// Activar o destacar un producto no pisa el stock que un pedido descuente al mismo tiempo.
@DynamicUpdate
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    private String imageUrl;

    @Column(nullable = false)
    @Min(0)
    private Integer stock;

    @Column(nullable = false)
    private Integer minimumStock;

    @Column(name = "product_type", nullable = false)
    @Builder.Default
    private String productType = "NORMAL";

    @Column(name = "stock_unit", nullable = false)
    @Builder.Default
    private String stockUnit = "UNITS";

    @Builder.Default
    @Column(nullable = false)
    private Boolean active = false;

    /** Se muestra en "Elegidos por nuestros clientes" de la home. */
    @Builder.Default
    @Column(nullable = false)
    private Boolean featured = false;

    @NotNull(message = "El precio es obligatorio")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    /** Lo que le cuesta al negocio, en la misma unidad que `price`. Null = sin cargar. Solo lo ve el admin. */
    @Column(precision = 10, scale = 2)
    private BigDecimal cost;

    /**
     * Paquetes de un producto a granel (por ejemplo 250 g, 500 g y 1 kg), cada uno
     * con su precio. Si un producto a granel no tiene paquetes, se vende de a 100 g
     * con `price`. `price` (cada 100 g) es además el que usa "Armá tu mix".
     */
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("grams ASC")
    @BatchSize(size = 100)
    @Builder.Default
    private List<ProductPack> packs = new ArrayList<>();

    /** El cliente elige si lo quiere con sal o sin sal (mismo precio y mismo stock). */
    @Builder.Default
    @Column(name = "salt_choice", nullable = false)
    private Boolean saltChoice = false;

    /** Se puede usar como ingrediente en "Armá tu mix" (solo productos a granel que no son un mix). */
    @Builder.Default
    @Column(name = "mix_ingredient", nullable = false)
    private Boolean mixIngredient = false;

    public static final String MIX_ROLE_BASE = "BASE";
    public static final String MIX_ROLE_SEED = "SEED";
    public static final String MIX_ROLE_SWEET = "SWEET";

    /** Tipo en "Armá tu mix": BASE (frutos secos), SEED (semillas) o SWEET (extra dulce). Vacío = BASE. */
    @Column(name = "mix_role", length = 10)
    private String mixRole;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    /** Precio del paquete de ese peso, o null si no se vende en ese tamaño. */
    public BigDecimal packPrice(int grams) {
        return packs.stream()
                .filter(pack -> pack.getGrams() == grams)
                .map(ProductPack::getPrice)
                .findFirst()
                .orElse(null);
    }

    /** Costo de esa cantidad de stock (gramos o unidades), o null si no se cargó el costo. */
    public BigDecimal costOf(int stockAmount) {
        if (cost == null) {
            return null;
        }
        BigDecimal total = cost.multiply(BigDecimal.valueOf(stockAmount));
        // A granel el costo es cada 100 g.
        return "GRAMS".equals(stockUnit) ? total.divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP) : total;
    }

    /** Costo de un paquete: su peso más el envase. Null si el producto no tiene costo. */
    public BigDecimal packCost(int grams) {
        BigDecimal content = costOf(grams);
        BigDecimal packaging = packs.stream()
                .filter(pack -> pack.getGrams() == grams)
                .map(ProductPack::getPackagingCost)
                .filter(Objects::nonNull)
                .findFirst()
                .orElse(BigDecimal.ZERO);
        return content == null ? null : content.add(packaging);
    }

    /** Se vende en paquetes (y no de a 100 g). */
    public boolean soldInPacks() {
        return "GRAMS".equals(stockUnit) && !packs.isEmpty();
    }

    /** Usable en "Armá tu mix": a granel, no es un mix y está marcado como ingrediente. */
    public boolean isMixIngredient() {
        return "GRAMS".equals(stockUnit)
                && !"MIX".equals(productType)
                && Boolean.TRUE.equals(mixIngredient);
    }

    public String mixRoleOrDefault() {
        return mixRole == null ? MIX_ROLE_BASE : mixRole;
    }

    public static String packLabel(int grams) {
        return grams % 1000 == 0 ? (grams / 1000) + " kg" : grams + " g";
    }

    @PrePersist
    public void prePersist() {
        if (active == null) {
            active = true;
        }

        if (productType == null) {
            productType = "NORMAL";
        }

        if (featured == null) {
            featured = false;
        }

        if (stockUnit == null) {
            stockUnit = "UNITS";
        }

        if (mixIngredient == null) {
            mixIngredient = false;
        }

        if (saltChoice == null) {
            saltChoice = false;
        }
    }
}