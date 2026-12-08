# Plan to re-train BERTopic for more accuracy

As of Dec 3, we have roughly double the amount of full text stories in the Hugging Face database as when I first trained the BERTopic model and froze it. I want to retrain the BERTopic model as of today on the full corpus and then do a comparison of the performance for this new topic modeling to the old one to see if accuracy has improved.

I suspect it will improve since we have a lot more data now. If we use a new frozen model, we need to add some text to the site that documents the switch to a newly trained model and also assign version control to the models. So we need to save the first (oringinal) model weights somewhere in case we want to revert quickly back to that one. 

First propose a plan for retraining the BERTopic model. Then once I approve the plan, implement the training. 

