module dao_counter4 (carry,
    clk,
    one,
    rst_n,
    q);
 output carry;
 input clk;
 input one;
 input rst_n;
 output [3:0] q;

 wire \c[1] ;
 wire \c[2] ;
 wire \c[3] ;
 wire \d[0] ;
 wire \d[1] ;
 wire \d[2] ;
 wire \d[3] ;

 sky130_fd_sc_hd__decap_3 FILLER_0_23 ();
 sky130_fd_sc_hd__fill_2 FILLER_0_26 ();
 sky130_fd_sc_hd__decap_3 FILLER_0_29 ();
 sky130_fd_sc_hd__decap_3 FILLER_0_32 ();
 sky130_fd_sc_hd__decap_3 FILLER_0_35 ();
 sky130_fd_sc_hd__fill_2 FILLER_0_38 ();
 sky130_fd_sc_hd__decap_3 FILLER_0_50 ();
 sky130_fd_sc_hd__fill_1 FILLER_0_53 ();
 sky130_fd_sc_hd__fill_1 FILLER_1_29 ();
 sky130_fd_sc_hd__decap_3 FILLER_1_3 ();
 sky130_fd_sc_hd__decap_3 FILLER_1_50 ();
 sky130_fd_sc_hd__fill_1 FILLER_1_53 ();
 sky130_fd_sc_hd__decap_3 FILLER_1_6 ();
 sky130_fd_sc_hd__decap_3 FILLER_2_25 ();
 sky130_fd_sc_hd__fill_2 FILLER_2_3 ();
 sky130_fd_sc_hd__decap_3 FILLER_2_49 ();
 sky130_fd_sc_hd__fill_2 FILLER_2_52 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_12 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_15 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_18 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_21 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_24 ();
 sky130_fd_sc_hd__fill_1 FILLER_3_27 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_29 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_3 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_42 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_45 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_48 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_51 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_6 ();
 sky130_fd_sc_hd__decap_3 FILLER_3_9 ();
 sky130_fd_sc_hd__decap_3 PHY_EDGE_ROW_0_Left_4 ();
 sky130_fd_sc_hd__decap_3 PHY_EDGE_ROW_0_Right_0 ();
 sky130_fd_sc_hd__decap_3 PHY_EDGE_ROW_1_Left_5 ();
 sky130_fd_sc_hd__decap_3 PHY_EDGE_ROW_1_Right_1 ();
 sky130_fd_sc_hd__decap_3 PHY_EDGE_ROW_2_Left_6 ();
 sky130_fd_sc_hd__decap_3 PHY_EDGE_ROW_2_Right_2 ();
 sky130_fd_sc_hd__decap_3 PHY_EDGE_ROW_3_Left_7 ();
 sky130_fd_sc_hd__decap_3 PHY_EDGE_ROW_3_Right_3 ();
 sky130_fd_sc_hd__tapvpwrvgnd_1 TAP_TAPCELL_ROW_0_8 ();
 sky130_fd_sc_hd__tapvpwrvgnd_1 TAP_TAPCELL_ROW_2_9 ();
 sky130_fd_sc_hd__tapvpwrvgnd_1 TAP_TAPCELL_ROW_3_10 ();
 sky130_fd_sc_hd__dfrtp_1 place0_ff (.CLK(clk),
    .D(\d[0] ),
    .RESET_B(rst_n),
    .Q(q[0]));
 sky130_fd_sc_hd__ha_1 place0_ha (.A(q[0]),
    .B(one),
    .COUT(\c[1] ),
    .SUM(\d[0] ));
 sky130_fd_sc_hd__dfrtp_1 place1_ff (.CLK(clk),
    .D(\d[1] ),
    .RESET_B(rst_n),
    .Q(q[1]));
 sky130_fd_sc_hd__ha_1 place1_ha (.A(q[1]),
    .B(\c[1] ),
    .COUT(\c[2] ),
    .SUM(\d[1] ));
 sky130_fd_sc_hd__dfrtp_1 place2_ff (.CLK(clk),
    .D(\d[2] ),
    .RESET_B(rst_n),
    .Q(q[2]));
 sky130_fd_sc_hd__ha_1 place2_ha (.A(q[2]),
    .B(\c[2] ),
    .COUT(\c[3] ),
    .SUM(\d[2] ));
 sky130_fd_sc_hd__dfrtp_1 place3_ff (.CLK(clk),
    .D(\d[3] ),
    .RESET_B(rst_n),
    .Q(q[3]));
 sky130_fd_sc_hd__ha_1 place3_ha (.A(q[3]),
    .B(\c[3] ),
    .COUT(carry),
    .SUM(\d[3] ));
endmodule
