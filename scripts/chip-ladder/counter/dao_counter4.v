// Dao counter, four places. Flip and carry, and nothing else.
//
// Each place is two SKY130 cells from sky130_fd_sc_hd:
//   ha_1    the half adder.  SUM = A xor B is the flip, COUT = A and B is the carry.
//   dfrtp_1 the flip-flop that holds the place between ticks.
// `one` is the One that comes in on every tick; `carry` is the One that goes
// out when all four places turn over: one whole turn counts as one.
// Two of these in a row (carry -> one) are an eight-place counter.
//
// The cells are instantiated by name so the flow keeps them: nothing here is
// left for synthesis to choose.
`default_nettype none
module dao_counter4 (
    input  wire       clk,
    input  wire       rst_n,
    input  wire       one,
    output wire [3:0] q,
    output wire       carry
);
    wire [3:0] d;
    wire [3:1] c;

    sky130_fd_sc_hd__ha_1 place0_ha (.A(q[0]), .B(one),  .SUM(d[0]), .COUT(c[1]));
    sky130_fd_sc_hd__ha_1 place1_ha (.A(q[1]), .B(c[1]), .SUM(d[1]), .COUT(c[2]));
    sky130_fd_sc_hd__ha_1 place2_ha (.A(q[2]), .B(c[2]), .SUM(d[2]), .COUT(c[3]));
    sky130_fd_sc_hd__ha_1 place3_ha (.A(q[3]), .B(c[3]), .SUM(d[3]), .COUT(carry));

    sky130_fd_sc_hd__dfrtp_1 place0_ff (.CLK(clk), .D(d[0]), .RESET_B(rst_n), .Q(q[0]));
    sky130_fd_sc_hd__dfrtp_1 place1_ff (.CLK(clk), .D(d[1]), .RESET_B(rst_n), .Q(q[1]));
    sky130_fd_sc_hd__dfrtp_1 place2_ff (.CLK(clk), .D(d[2]), .RESET_B(rst_n), .Q(q[2]));
    sky130_fd_sc_hd__dfrtp_1 place3_ff (.CLK(clk), .D(d[3]), .RESET_B(rst_n), .Q(q[3]));
endmodule
`default_nettype wire
