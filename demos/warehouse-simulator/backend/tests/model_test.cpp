#include "warehouse/model.hpp"
#include <cassert>
int main(){warehouse::WarehouseWorld w(7);w.addRobot("r1",{0,0});w.addRobot("r2",{1,0});w.addResource("camera");assert(w.submitOrder("a","sku",1));assert(w.submitOrder("b","sku",1));assert(w.assignRobot("a","r1"));assert(w.assignRobot("b","r2"));assert(w.requestResource("a","camera"));assert(!w.requestResource("b","camera"));assert(w.resources().at("camera").waiters.size()==1);w.releaseResource("a","camera");assert(w.resources().at("camera").owner.value()=="b");assert(w.cancelOrder("b"));return 0;}
