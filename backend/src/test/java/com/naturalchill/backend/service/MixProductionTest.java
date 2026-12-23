package com.naturalchill.backend.service;

import com.naturalchill.backend.entity.MixComponent;
import com.naturalchill.backend.entity.Product;
import com.naturalchill.backend.repository.MixComponentRepository;
import com.naturalchill.backend.repository.ProductRepository;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

/** Fabricar un mix bloquea los productos y suma el stock en la unidad del mix. */
class MixProductionTest {

    private final MixComponentRepository recipes = mock(MixComponentRepository.class);
    private final ProductRepository products = mock(ProductRepository.class);
    private final MixComponentService service = new MixComponentService(recipes, products, mock(StockHistory.class));

    private static Product product(long id, String type, String unit, int stock) {
        Product product = new Product();
        product.setId(id);
        product.setName("Producto " + id);
        product.setProductType(type);
        product.setStockUnit(unit);
        product.setStock(stock);
        return product;
    }

    private Product produceTwo(String mixUnit) {
        Product mix = product(1L, "MIX", mixUnit, 10);
        Product almonds = product(2L, "NORMAL", "GRAMS", 1000);
        when(recipes.findByMixProductIdOrderByIdAsc(1L)).thenReturn(
                List.of(MixComponent.builder().mixProduct(mix).product(almonds).grams(300).build()));
        when(products.findAllByIdForUpdate(Set.of(1L, 2L))).thenReturn(List.of(mix, almonds));

        service.produceMix(1L, 2);

        assertEquals(400, almonds.getStock());
        verify(products, never()).findById(any());
        return mix;
    }

    @Test
    void bulkMixGainsGrams() {
        assertEquals(610, produceTwo("GRAMS").getStock());
    }

    @Test
    void unitMixGainsUnits() {
        assertEquals(12, produceTwo("UNITS").getStock());
    }
}
