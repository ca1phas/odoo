from fixlib import *
log_fix('wms','SALES-B8','done',
 'When an order line is set to 0, its cancelled operation is not reserved again and is not sent, also when the line is raised again afterwards: the delivery then sends only the new quantity.',
 '订单行改为 0 之后，被取消的作业不会再被预留，也不会出货；之后再把数量调高也一样，送货单只发新的数量。',
 objects=['workflow Inventory - prepare reservation details 6ac62902f43c1c6efbfc47c3 (the copy used by Inventory - reserve after confirmation), step This move (to plan its lines): only when Status is not Done and not Cancelled','workflow Inventory - prepare reservation details 6ac5afb6acc2cad9b0351645 (the copy used by Check Availability), same condition, repaired at 12:59','workflow Validate 6ac5a9a7a7d67805999c1b2e, steps Moves, Remaining Move, Finish Moves: Status is not Cancelled'],
 undo="undo('6ac62902f43c1c6efbfc47c3','6b2d910fbecccd95cf79c921'), undo('6ac5afb6acc2cad9b0351645','6b0f82b138872fd0e366df58'), undo('6ac5a9a7a7d67805999c1b2e','6b2ddb2ff628c04aa3ac6056')",
 test='The second tester\'s steps: order S00937 with 2 Peg and 2 Cap, confirmed, Cap to 0, 25 s later Cap to 1, a minute later Validate. Ordinary case: order S00938, Cap 2 raised to 3, 1 of 3 Peg sent with Create Backorder, Create Return, Validate of the return and of the backorder.',
 seen='Cause: there are two workflows of this name and the first repair changed only the one of Check Availability. S00937, UWA/OUT/03877: the operation of 2 stayed Cancelled with 0, the new one of 1 was reserved; Done, Cap stock 13 to 12, Delivered 1, order saved again. S00938: Cap 3 and Peg 1 sent, backorder of 2 Peg, return brought back 3 and 1, stock right at the end. No failed run.',
 left='Not tried: Unreserve and Check Availability after the line was raised again (the second tester saw them work after setting it to 0). S00939 stays open with its delivery UWA/OUT/03894 (1 Peg reserved).',
 records=['S00937','UWA/OUT/03877','S00938','UWA/OUT/03881','UWA/OUT/03883','UWA/IN/03886','S00939','UWA/OUT/03894'])
