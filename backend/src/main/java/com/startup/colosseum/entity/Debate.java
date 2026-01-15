package com.startup.colosseum.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.OffsetDateTime;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "debates")
public class Debate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String gamemode;

    @Column(nullable = false)
    private String difficulty;

    @Column(nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @Lob
    @Column(nullable = false)
    private String fullConversation;

    private String result;

    @Lob
    private String feedback;
}
