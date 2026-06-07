package com.asquare.statiox.repository;

import com.asquare.statiox.entity.StationeryRequest;
import com.asquare.statiox.entity.User;
import com.asquare.statiox.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface StationeryRequestRepository extends JpaRepository<StationeryRequest, Long> {

    List<StationeryRequest> findByRequester(User requester);

    List<StationeryRequest> findBySuperiorEmailAndStatusIn(String superiorEmail, List<RequestStatus> statuses);

    @Query("""
        SELECT ri.stationeryItem.name, SUM(ri.lineTotal), SUM(ri.quantity)
        FROM RequestItem ri
        GROUP BY ri.stationeryItem.id, ri.stationeryItem.name
        """)
    List<Object[]> findItemCostSummary();

    @Query("""
        SELECT SUM(sr.totalCost) FROM StationeryRequest sr
        WHERE sr.status = com.asquare.statiox.enums.RequestStatus.APPROVED
        """)
    java.math.BigDecimal findTotalApprovedCost();
}
