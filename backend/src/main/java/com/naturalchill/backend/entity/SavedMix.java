package com.naturalchill.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** Mezcla que un cliente guardó en su cuenta para volver a comprarla. No reserva stock ni fija precio. */
@Entity
@Table(name = "saved_mixes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SavedMix {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 60)
    private String name;

    @ElementCollection
    @CollectionTable(name = "saved_mix_items", joinColumns = @JoinColumn(name = "saved_mix_id"))
    @OrderColumn(name = "position")
    @Builder.Default
    private List<SavedMixItem> items = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
