package com.asquare.statiox.repository;

import com.asquare.statiox.entity.StationeryItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StationeryItemRepository extends JpaRepository<StationeryItem, Long> {
    List<StationeryItem> findByActiveTrue();
}
