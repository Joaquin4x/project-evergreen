package com.naturalchill.backend.dto;

public class DashboardDTO {

    private Double salesMonth;
    private Double costs;
    private Double profit;
    private Double margin;

    private Integer productsSold;
    private Integer lowStock;

    private Double goal;

    public DashboardDTO() {
    }

    public DashboardDTO(Double salesMonth, Double costs, Double profit,
                        Double margin, Integer productsSold,
                        Integer lowStock, Double goal) {
        this.salesMonth = salesMonth;
        this.costs = costs;
        this.profit = profit;
        this.margin = margin;
        this.productsSold = productsSold;
        this.lowStock = lowStock;
        this.goal = goal;
    }

    public Double getSalesMonth() {
        return salesMonth;
    }

    public void setSalesMonth(Double salesMonth) {
        this.salesMonth = salesMonth;
    }

    public Double getCosts() {
        return costs;
    }

    public void setCosts(Double costs) {
        this.costs = costs;
    }

    public Double getProfit() {
        return profit;
    }

    public void setProfit(Double profit) {
        this.profit = profit;
    }

    public Double getMargin() {
        return margin;
    }

    public void setMargin(Double margin) {
        this.margin = margin;
    }

    public Integer getProductsSold() {
        return productsSold;
    }

    public void setProductsSold(Integer productsSold) {
        this.productsSold = productsSold;
    }

    public Integer getLowStock() {
        return lowStock;
    }

    public void setLowStock(Integer lowStock) {
        this.lowStock = lowStock;
    }

    public Double getGoal() {
        return goal;
    }

    public void setGoal(Double goal) {
        this.goal = goal;
    }

    // getters y setters
}