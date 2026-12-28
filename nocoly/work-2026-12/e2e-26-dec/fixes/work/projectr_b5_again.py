from projectr_lib import *
w=Sheet('Order Lines','E2E-PRJ-B5','projectr')
A,R='$6b2ad206bb0a1fd6d9c22e72$','$6b2ad6eaee32e0febcf0875e$'
w.change({'6b2fdb4bee32e0febcf58e9e':{'dataSource':f'({R}+1-cMIN(1,{R}*1000000))*{A}'}},'the same sum written the other way round, so that it is worked out on the lines there are')
