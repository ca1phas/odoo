const F=['Number','Matching #','Residual Amount','Matched Debits','Matched Credits','Matched as Debit','Matched as Credit'];
for(const i of ['adb0721b-713b-4f15-be92-a39fb9104e90','4044334a-5851-4fcc-ad4b-f182c59357bc','734184b4-bfb9-4c2f-a09c-d6b29577143b']) log(J(await api.get('Journal Items',i,F)));
