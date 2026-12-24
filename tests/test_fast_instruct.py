import io,json,unittest
from unittest.mock import patch
import local_model
class TestFastInstruct(unittest.TestCase):
 def response(self,events):
    return io.BytesIO(b'\n'.join(json.dumps(e).encode() for e in events)+b'\n')
 def test_instruct_does_not_request_thinking_or_schema_buffering(self):
    events=[{'message':{'content':'The first sentence. '},'done':False},{'message':{'content':'A second sentence.'},'done':True}]
    with patch.object(local_model,'json_request',return_value=self.response(events)) as req:
      chunks=list(local_model.stream(local_model.FAST_MODEL,'s','p','quick'))
      self.assertEqual(''.join(chunks),'The first sentence. A second sentence.')
      self.assertGreaterEqual(len(chunks),2);body=req.call_args[0][1]
      self.assertNotIn('think',body);self.assertNotIn('format',body)
      self.assertEqual(body['options']['num_ctx'],2048);self.assertEqual(body['options']['num_predict'],120)
 def test_instruct_discards_thinking_field_and_detects_split_self_talk(self):
    with patch.object(local_model,'json_request',return_value=self.response([{'message':{'thinking':'draft','content':'Hello, Uwem.'},'done':True}])):
      self.assertEqual(local_model.complete(local_model.FAST_MODEL,'s','p'),'Hello, Uwem.')
    with patch.object(local_model,'json_request',return_value=self.response([{'message':{'content':'Okay, the '},'done':False},{'message':{'content':'user wants a greeting.'},'done':True}])):
      with self.assertRaises(local_model.FinalAnswerError):list(local_model.stream(local_model.FAST_MODEL,'s','p'))
 def test_instruct_json_extraction_still_valid(self):
    with patch.object(local_model,'json_request',return_value=self.response([{'message':{'content':'{"findings":[]}'},'done':True}])) as req:
      self.assertEqual(local_model.complete(local_model.FAST_MODEL,'s','p',json_mode=True),'{"findings":[]}')
      self.assertEqual(req.call_args[0][1]['format'],'json')
if __name__=='__main__':unittest.main()
