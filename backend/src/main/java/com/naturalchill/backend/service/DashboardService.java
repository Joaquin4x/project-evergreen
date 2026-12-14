package com.naturalchill.backend.service;
import org.springframework.stereotype.Service;
import com.naturalchill.backend.dto.DashboardDTO;

@Service
public class DashboardService {

    public DashboardDTO getDashboard() {

        DashboardDTO dto = new DashboardDTO();

        dto.setSalesMonth(128500.0);
        dto.setCosts(82200.0);
        dto.setProfit(46300.0);
        dto.setMargin(36.0);

        dto.setProductsSold(248);
        dto.setLowStock(6);

        dto.setGoal(165000.0);

        return dto;
    }
}